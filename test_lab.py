import unittest
import lab
from app import compute


class CountTests(unittest.TestCase):
    def test_diagonal_neighbors(self):
        self.assertEqual(list(lab.components([[0,255],[255,0]],50,1)), [[.5,.5,2]])

    def test_minimum_and_cutoff(self):
        self.assertEqual(list(lab.components([[1,4,0]],4,2)), [])

    def test_phantom(self):
        self.assertEqual(compute({})['metrics'][0],96)
        self.assertEqual(compute({'area': 200})['metrics'][1],48)

    def test_crop_validation(self):
        with self.assertRaises(ValueError):
            compute({'pixels':[54]*120})
        self.assertEqual(compute({'pixels':[255]*60000})['dots'],[])
